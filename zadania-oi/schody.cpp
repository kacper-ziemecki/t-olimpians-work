// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Przez schody miedzy pietrami i oraz i+1 musi przejsc |f_i| osob, gdzie f_i = (a_1+..+a_i) - (b_1+..+b_i). Znak mowi o kierunku; ruch w gore i w dol liczymy osobno (w dol to odwrocone pietra).
// 2. Dla ruchu w gore niech C_i(k) to chwila k-tego przejscia schodow i. Ludzie z pietra i sa gotowi od razu, wiec C_i(k) = max(k, 1 + C_{i-1}(k - a_i)) dla k > a_i oraz C_i(k) = k dla k <= a_i.
// 3. Po rozwinieciu: C_i(f_i) = max po t <= i, dla ktorych A_t > B_i, z wartosci (i - B_i) + (A_t - t), gdzie A, B to sumy prefiksowe.
// 4. Lewy koniec przedzialu t nie maleje (B rosnie), wiec maksimum liczymy kolejka monotoniczna. Wynik to maksimum po wszystkich schodach i obu kierunkach.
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

int n;

ll run(const vector<ll>& a, const vector<ll>& b){
    vector<ll> A(n + 1, 0), B(n + 1, 0);
    for(int i = 1; i <= n; i++){ A[i] = A[i - 1] + a[i]; B[i] = B[i - 1] + b[i]; }
    vector<int> dq(n + 1);
    int qh = 0, qt = 0, tmin = 1;
    ll best = 0;
    auto val = [&](int t){ return A[t] - t; };
    for(int i = 1; i < n; i++){
        while(qt > qh && val(dq[qt - 1]) <= val(i)) qt--;
        dq[qt++] = i;
        if(A[i] - B[i] <= 0) continue;
        while(A[tmin] <= B[i]) tmin++;
        while(dq[qh] < tmin) qh++;
        best = max(best, i - B[i] + val(dq[qh]));
    }
    return best;
}

void solve(){
    n = rd();
    vector<ll> a(n + 1), b(n + 1);
    for(int i = 1; i <= n; i++) a[i] = rd();
    for(int i = 1; i <= n; i++) b[i] = rd();
    ll ans = run(a, b);
    reverse(a.begin() + 1, a.end());
    reverse(b.begin() + 1, b.end());
    ans = max(ans, run(a, b));
    cout << ans << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
