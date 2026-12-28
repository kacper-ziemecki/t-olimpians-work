// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Nawiasowanie jest dobre, gdy jego saldo (otwarte minus zamkniete) caly czas lezy w [0,H] i konczy sie w 0.
// 2. Zachlannie: idziemy od lewej i odwracamy nawias dopiero wtedy, gdy wyprowadzilby saldo poza [0,H].
//    Odwrocenie wczesniej nic nie daje, a pozniej juz jest za pozno.
// 3. Nowe saldo nigdy nie przekracza starego (zaczynamy od odwracania otwierajacych), wiec na koncu samo wynosi 0.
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
    int n,h,bal=0,ans=0;
    string s;
    cin>>n>>h>>s;
    for(char c:s){
        bool open=(c=='(');
        if((open && bal==h) || (!open && bal==0)){ // nawias psuje saldo - odwracamy
            open=!open;
            ans++;
        }
        bal+=open?1:-1;
    }
    cout<<ans<<endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
