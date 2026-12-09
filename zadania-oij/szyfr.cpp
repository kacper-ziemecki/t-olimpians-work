// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Szyfr (szy) - XI OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Wystarczy zacząć od środka zakresu, 500000, i dla '>' dodawać 1, dla '<' odejmować 1, dla '=' nic.
    2. Przy n <= 500000 wykonamy najwyżej 499999 ruchów, więc liczby zostaną w [1, 999999].
    Złożoność: O(n).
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
    int n;
    string s;
    cin >> n >> s;
    int x = 500000;
    cout << x;
    for(char c : s){
        if(c == '>') x++;
        else if(c == '<') x--;
        cout << ' ' << x;
    }
    cout << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
