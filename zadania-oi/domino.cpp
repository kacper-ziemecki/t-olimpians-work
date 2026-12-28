// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Pelny pas 2 x k ma F(k) pokryc: F(1)=1, F(2)=2, F(3)=3, F(4)=5 ... (liczby Fibonacciego).
// 2. Pojedyncze zamalowane pole wymusza ulozenie kostek az do nastepnego takiego pola, wiec liczba pokryc planszy
//    to iloczyn liczb Fibonacciego, a najtanszym separatorem pasow jest jedna w calosci zamalowana kolumna.
// 3. Rozkladamy wiec m na iloczyn F(k1)*F(k2)*..., placac k+1 za kazdy czynnik (na koncu odejmujemy 1 separator).
// 4. Rozkladow jest malo (niejednoznaczne sa tylko 8 i 144), wiec wystarczy rekurencja z zapamietywaniem.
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
typedef pair<ll,ll> pll;

const int INF=1e9;
vector<ll> f;                                // f[i] = liczba pokryc pasa dlugosci i+2
map<pll,int> memo;

// najmniejszy koszt rozkladu m na liczby f[0..i]
int rec(ll m,int i){
    if(m==1) return 0;
    if(i<0) return INF;
    auto it=memo.find({m,i});
    if(it!=memo.end()) return it->second;
    int r=rec(m,i-1);
    if(m%f[i]==0) r=min(r,rec(m/f[i],i)+i+3);
    return memo[{m,i}]=r;
}

void solve(){
    ll m;
    cin >> m;
    f={2,3};
    while(f.back()<=m) f.pb(f[f.size()-1]+f[f.size()-2]);
    if(m==1){
        cout << 1 << '\n';
        return;
    }
    int r=rec(m,(int)f.size()-1);
    if(r>=INF) cout << "NIE\n";
    else cout << r-1 << '\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
