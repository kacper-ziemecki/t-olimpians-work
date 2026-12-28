// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Warunek z tresci to: nikt nie zazdrosci po usunieciu dowolnego przedmiotu z cudzej czesci (wystarczy sprawdzic najtanszy).
// 2. Dziel i wybieraj: Bajtyna dzieli przedmioty na dwie czesci "sprawiedliwe" wedlug swoich wartosci, a Bitek bierze te, ktora woli. Bitek wtedy w ogole nie zazdrosci.
// 3. Podzial Bajtyny: sortujemy malejaco po a i kazdy przedmiot dajemy do czesci o mniejszej sumie.
// 4. Ostatni przedmiot dolozony do wiekszej czesci jest w niej najtanszy, a gdy go dokladalismy, ta czesc byla mniejsza. Wiec wieksza czesc bez najtanszego przedmiotu nie przewyzsza drugiej.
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

void solve(){
    int n = rd();
    vector<ll> a(n), b(n);
    for(auto& x : a) x = rd();
    for(auto& x : b) x = rd();
    vector<int> o(n);
    iota(o.begin(),o.end(), 0);
    sort(o.begin(),o.end(), [&](int i, int j){ return a[i] > a[j]; });
    // podzial wedlug Bajtyny: zawsze do mniejszej czesci
    vector<int> side(n);
    ll s[2] = {0, 0};
    for(int i : o){
        side[i] = s[0] <= s[1] ? 0 : 1;
        s[side[i]] += a[i];
    }
    // Bitek bierze czesc, ktora jest dla niego cenniejsza
    ll t[2] = {0, 0};
    for(int i = 0; i < n; i++) t[side[i]] += b[i];
    int bit = t[0] >= t[1] ? 0 : 1;
    for(int i = 0; i < n; i++) cout << (side[i] == bit ? 1 : 0) << " \n"[i == n - 1];
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
