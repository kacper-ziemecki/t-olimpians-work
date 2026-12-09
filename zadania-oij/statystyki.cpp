// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Statystyki (sta) - III OIG, etap I

    Obserwacje:
    1. Wszystko liczymy w jednym przejściu po tekście: spacje znak po znaku, liczby i słowa
       jako maksymalne bloki cyfr / liter (początek bloku = poprzedni znak innego typu).
    2. Zdanie to fragment między kropkami (lub od początku tekstu) zakończony kropką,
       zawierający słowo - pamiętamy, czy od ostatniej kropki wystąpiła litera.
    3. Palindrom: słowo równe swojemu odwróceniu po sprowadzeniu do małych liter.
    Złożoność: O(długość tekstu).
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
    cin >> n;
    vector<int> a(n);
    for(auto &x : a) cin >> x;
    string s;
    getline(cin, s); // koniec drugiego wiersza
    getline(cin, s);
    if(!s.empty() && s.back() == '\r') s.pop_back();
    long long st[6] = {0};
    bool litera_w_zdaniu = false;
    int L = s.size();
    for(int i = 0; i < L; i++){
        char c = s[i];
        if(c == ' ') st[1]++;
        if(isdigit(c) && (i == 0 || !isdigit(s[i - 1]))) st[2]++;
        if(isalpha(c)){
            litera_w_zdaniu = true;
            if(i == 0 || !isalpha(s[i - 1])){ // początek słowa
                int j = i;
                while(j < L && isalpha(s[j])) j++;
                st[3]++;
                bool pal = true;
                for(int p = i, q = j - 1; p < q && pal; p++, q--) if(tolower(s[p]) != tolower(s[q])) pal = false;
                st[5] += pal;
            }
        }
        if(c == '.'){ st[4] += litera_w_zdaniu; litera_w_zdaniu = false; }
    }
    for(int i = 0; i < n; i++) cout << st[a[i]] << (i + 1 < n ? ' ' : '\n');
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
