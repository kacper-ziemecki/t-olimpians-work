// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Palindroliczby (pal) - III OIG, etap II

    Obserwacje:
    1. n ma do 1001 cyfr, więc trzymamy je jako tablicę cyfr dziesiętnych. Zapis
       w podstawie k dostajemy, dzieląc pisemnie przez k i zbierając reszty (cyfry od końca).
    2. Dla każdej podstawy 2..10 sprawdzamy, czy otrzymany ciąg cyfr jest palindromem.
       Najdłuższy jest zapis dwójkowy (ok. 3300 cyfr), a każde dzielenie kosztuje O(1001).
    Złożoność: O(9 * 3300 * 1001).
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
    cin >> s;
    bool jest = false;
    for(int k = 2; k <= 10; k++){
        vector<int> d;
        for(char c : s) d.pb(c - '0');
        string zapis; // cyfry w podstawie k, od najmniej znaczącej
        while(!d.empty()){
            vector<int> q;
            int r = 0;
            for(int x : d){ // dzielenie pisemne przez k
                r = r * 10 + x;
                if(!q.empty() || r / k > 0) q.pb(r / k);
                r %= k;
            }
            zapis += char('0' + r);
            d = q;
        }
        string odw(zapis.rbegin(), zapis.rend());
        if(zapis == odw){ cout << k << ' ' << odw << endl; jest = true; }
    }
    if(!jest) cout << "NIE" << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
