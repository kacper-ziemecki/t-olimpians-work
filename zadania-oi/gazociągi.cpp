// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Rurociag z (x,y) do (x',y') ma dlugosc (x'-x)+(y-y'), wiec suma nie zalezy od przyporzadkowania.
//    Trzeba znalezc dowolne poprawne.
// 2. Idziemy ze wschodu na wschod (rosnaco po x; przy tym samym x najpierw punkty wydobycia) i trzymamy
//    zbior wolnych punktow wydobycia. Wszystkie maja dobre x.
// 3. Stacji o wysokosci y' dajemy wolny punkt o najmniejszym y>=y': wyzsze punkty przydadza sie innym.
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
    cin >> n;
    vector<array<int,4>> e;                // x, rodzaj, y, numer
    long long sum=0;
    for(int k=0;k<2;k++) for(int i=1,x,y;i<=n;i++){
        cin >> x >> y;
        sum+= k ? x-y : y-x;
        e.pb({x,k,y,i});
    }
    sort(e.begin(),e.end());
    cout << sum << endl;
    set<pair<int,int>> s;
    for(auto [x,k,y,i]:e){
        if(!k){ s.insert({y,i}); continue; }
        auto it=s.lower_bound({y,0});
        cout << it->second << ' ' << i << endl;
        s.erase(it);
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
