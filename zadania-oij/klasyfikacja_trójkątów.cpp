// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Klasyfikacja trójkątów (tro) - XXI OIJ, I etap

    Obserwacje:
    1. Trzeci kąt to 180 - a - b. Trójkąt istnieje, gdy wszystkie trzy kąty są dodatnie.
    2. O rodzaju decyduje największy kąt: mniejszy niż 90, równy 90 albo większy niż 90.
    Złożoność: O(1).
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
    int a, b;
    cin >> a >> b;
    int c = 180 - a - b;
    if(a <= 0 || b <= 0 || c <= 0){
        cout << "NIE" << endl;
        return;
    }
    cout << "TAK" << endl;
    int mx = max({a, b, c});
    if(mx < 90) cout << "Ostrokatny" << endl;
    else if(mx == 90) cout << "Prostokatny" << endl;
    else cout << "Rozwartokatny" << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
