// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Dla nieparzystego k kolejne k gniazd ma razem k(k+1)/2 dzieci, co dzieli sie przez k. Dlatego typy dzieci zaleza tylko od typu gniazda t: to t kolejnych typow od (1 + t(t-1)/2) mod k, wiec kazdy typ wystepuje najwyzej raz.
// 2. Sciezka idzie w gore do szczytu j i potem w dol. Dla szczytu ustalonego typu sciezka jest wyznaczona jednoznacznie. Istnieje, gdy kolejne pary to ojciec-dziecko, a sasiedzi szczytu maja rozne typy (inaczej to to samo gniazdo).
// 3. Szczyt j daje tyle sciezek, ile jest gniazd typu a_j na glebokosci najwyzej p - max(j-1, d-j).
// 4. Niech pierwsze P poziomow ma N = m*k + r gniazd. Wtedy gniazd typu t jest m + [t <= r], a nastepny poziom daje r' = (1 + r(r+1)/2) mod k oraz m' = m(k+1)/2 + floor((1 + r(r+1)/2) / k).
// 5. Ciag r wpada w cykl dlugosci c. Przejscie calego cyklu to przeksztalcenie m -> A*m + B z A = ((k+1)/2)^c, wiec dla duzych P liczymy je wzorem na ciag geometryczny.
// 6. Potegi A bierzemy z dwoch tablic (mlodsze i starsze 15 bitow wykladnika).
#include<bits/stdc++.h>
#include<ext/pb_ds/tree_policy.hpp>
#include<ext/pb_ds/assoc_container.hpp>
using namespace std;
using namespace __gnu_pbds;
typedef tree<int, null_type, less<int>, rb_tree_tag, tree_order_statistics_node_update> pbds;
#define endl '\n'
#define pb push_back
void dbg_out(){cout << endl; }
template<typename Head, typename... Tail> void dbg_out(Head H, Tail... T){cout << ' ' << H; dbg_out(T...);}
#define dbg(...) cout << '(' << #__VA_ARGS__ << "):", dbg_out(__VA_ARGS__)

typedef long long ll;

// szybkie wczytywanie liczb calkowitych
int rd(){
    static char buf[1<<16];
    static size_t p=0,k=0;
    auto g=[&](){ if(p==k){ k=fread(buf,1,sizeof(buf),stdin); p=0; if(!k) return -1; } return (int)buf[p++]; };
    int c=g(),x=0;
    bool neg=false;
    while(c!=-1 && (c<'0' || c>'9')) neg=c=='-', c=g();
    while(c>='0' && c<='9') x=x*10+c-'0', c=g();
    return neg ? -x : x;
}

const ll MOD = 1000000007;
const int BL = 1 << 15;
int k, q, tail_, cyc;
vector<int> R, M;  // r oraz m (mod MOD) dla kolejnych poziomow
ll A, invA;        // mnoznik cyklu i odwrotnosc A-1
ll small_[BL], big_[BL];

ll power(ll a, ll e){
    ll r = 1;
    for(a %= MOD; e; e >>= 1, a = a * a % MOD) if(e & 1) r = r * a % MOD;
    return r;
}

void prepare(){
    vector<int> seen(k, -1);
    ll c = (k + 1) / 2, r = 0, m = 0;
    int i = 0, stop = INT_MAX;
    while(i <= stop){
        R.pb((int)r);
        M.pb((int)m);
        if(stop == INT_MAX){
            if(seen[r] >= 0){
                tail_ = seen[r];
                cyc = i - tail_;
                stop = tail_ + 2 * cyc;
            }
            else seen[r] = i;
        }
        ll x = 1 + r * (r + 1) / 2, d = x / k;
        m = (m * c + d) % MOD;
        r = x - d * k;
        i++;
    }
    A = power(c, cyc);
    invA = power((A + MOD - 1) % MOD, MOD - 2);
    small_[0] = big_[0] = 1;
    for(int j = 1; j < BL; j++) small_[j] = small_[j - 1] * A % MOD;
    ll g = small_[BL - 1] * A % MOD;
    for(int j = 1; j < BL; j++) big_[j] = big_[j - 1] * g % MOD;
}

// liczba gniazd typu t na glebokosci <= P
ll count_type(int t, int P){
    if(P <= 0) return 0;
    if(P < tail_ + cyc) return M[P] + (t <= R[P]);
    int e = (P - tail_) / cyc, j = P - e * cyc;
    ll B = (M[j + cyc] + MOD - A * M[j] % MOD) % MOD, m;
    if(A == 1) m = (M[j] + B * e) % MOD;
    else{
        ll w = small_[e & (BL - 1)] * big_[e >> 15] % MOD;
        m = (w * M[j] + (w + MOD - 1) % MOD * invA % MOD * B) % MOD;
    }
    return m + (t <= R[j]);
}

// czy gniazdo typu t ma dziecko typu c
bool child(int t, int c){
    int s = (int)((1 + (ll)t * (t - 1) / 2) % k), x = c - 1 - s;
    if(x < 0) x += k;
    return x < t;
}

void solve(){
    k = rd(); q = rd();
    prepare();
    while(q--){
        int d = rd(), p = rd();
        vector<int> a(d);
        for(int& x : a) x = rd();
        // dobre szczyty: z lewej strony spojny przedzial od poczatku, z prawej do konca
        int hi = 0, lo = d - 1;
        while(hi + 1 < d && child(a[hi + 1], a[hi])) hi++;
        while(lo > 0 && child(a[lo - 1], a[lo])) lo--;
        ll res = 0;
        for(int j = lo; j <= hi; j++){
            if(j > 0 && j < d - 1 && a[j - 1] == a[j + 1]) continue;
            res += count_type(a[j], p - max(j, d - 1 - j));
        }
        cout << res % MOD << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
