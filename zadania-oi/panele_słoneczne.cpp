// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Bok d jest dobry, gdy w przedziale [smin,smax] jest wielokrotnosc d, czyli smax/d > (smin-1)/d (dzielenie
//    calkowite), i tak samo dla wysokosci.
// 2. Gdy zwiekszamy d, nie zmieniajac smax/d ani wmax/d, warunek moze sie tylko poprawic. Wystarczy wiec sprawdzic
//    d, przy ktorych jeden z tych ilorazow zaraz sie zmieni. Jest ich O(sqrt(10^9)).
// 3. Sprawdzamy je od najwiekszego i konczymy na pierwszym dobrym (d=1 jest zawsze dobre).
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

void solve(){
    int n;
    cin>>n;
    while(n--){
        unsigned a,b,c,e;
        cin>>a>>b>>c>>e;
        a--, c--;
        unsigned d=min(b,e);
        while(true){
            unsigned x=b/d,y=e/d;
            if(x>a/d && y>c/d) break;
            // najwieksze mniejsze d, przy ktorym iloraz b/d lub e/d jest wiekszy
            d=max(b/(x+1),e/(y+1));
        }
        cout<<d<<'\n';
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
