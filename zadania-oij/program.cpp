// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Program (pro) - IV OIG, etap I

    Obserwacje:
    1. Poprawność sprawdzamy stosem: nawias otwierający kładziemy na stos, zamykający musi
       pasować do nawiasu na szczycie stosu; na końcu stos musi być pusty.
    2. Stopień zagnieżdżenia to największa wysokość stosu w trakcie przeglądania.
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
    string stos;
    stos.reserve(s.size());
    int maks = 0;
    for(char c : s){
        if(c == '(' || c == '[' || c == '{'){ stos += c; maks = max(maks, (int)stos.size()); }
        else{
            char o = (c == ')' ? '(' : c == ']' ? '[' : '{'); // pasujący nawias otwierający
            if(stos.empty() || stos.back() != o){ cout << "NIE" << endl; return; }
            stos.pop_back();
        }
    }
    if(!stos.empty()){ cout << "NIE" << endl; return; }
    cout << maks << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
