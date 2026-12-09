// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Rotacje (rot) - XII MOI, zawody indywidualne (próbne), etap II

    Obserwacje:
    1. Po |S| przeniesieniach słowo wraca do początkowej postaci, więc liczy się tylko
       r = k % |S| (k do 10^18 - wczytujemy je do long long).
    2. Po r przeniesieniach słowo zaczyna się od litery S[r], a dalej idą kolejne litery
       „w kółko”: S[(r + i) % |S|] dla i = 0, 1, ..., |S| - 1.
    Złożoność: O(|S|).
*/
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
    string s;
    long long k;
    cin >> s >> k;
    int n = s.size();
    int r = k % n;
    for(int i = 0; i < n; i++){
        cout << s[(r + i) % n];
    }
    cout << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
