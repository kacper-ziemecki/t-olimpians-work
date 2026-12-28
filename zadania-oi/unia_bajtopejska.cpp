// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Minimalne drzewo dla xor: dzielimy przedzial po najwyzszym roznym bicie; obie polowy lacza sie jedna krawedzia o najmniejszym xor.
// 2. Po pierwszym podziale lewa czesc jest sufiksem, a prawa prefiksem bloku dlugosci 2^k.
// 3. Pelny blok 2^k: F(k) = 2F(k-1) + 2^(k-1). Sufiks schodzi po bitach: albo caly lezy w gornej polowie,
//    albo obejmuje cala gorna polowe i czesc dolnej (krawedz laczaca kosztuje 2^(k-1)). Prefiks - symetrycznie.
// 4. Najmniejszy xor miedzy x >= a (sufiks) i y <= b (prefiks): idac od gory, bit a=1, b=0 wymusza koszt, a pierwszy bit a=0, b=1 konczy z zerem.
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

void solve(){
    ll F[61];
    F[0]=0;
    for(int k=1;k<=55;k++) F[k]=2*F[k-1]+(1LL<<(k-1));
    int q;
    cin >> q;
    while(q--){
        ll a,b;
        cin >> a >> b;
        if(a==b){ cout << "0\n"; continue; }
        int k=63-__builtin_clzll(a^b);       // najwyzszy rozny bit
        ll res=1LL<<k;
        a&=(1LL<<k)-1;
        b&=(1LL<<k)-1;
        // najtansza krawedz miedzy polowami
        for(int i=k-1;i>=0;i--){
            int x=a>>i&1,y=b>>i&1;
            if(x>y) res+=1LL<<i;
            else if(x<y) break;
        }
        // sufiks [a, 2^k) i prefiks [0, b]
        for(int i=k-1;i>=0;i--){
            if(!(a>>i&1)) res+=F[i]+(1LL<<i);
            if(b>>i&1) res+=F[i]+(1LL<<i);
        }
        cout << res << '\n';
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
