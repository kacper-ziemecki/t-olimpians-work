// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Zagadka (zagadka) - X OIG, zawody drużynowe, etap III

    Obserwacje:
    1. Z przykładów: cyfry kolejnych liczb tworzą jeden ciąg kolejnych cyfr
       (45 67 89 12, 1234 5678 9012 3456, 456 789 123 456). Po 9 jest 0, ale liczba nie może
       zaczynać się od 0 - wtedy zero pomijamy (89 -> 12, 789 -> 123).
    2. Krok między cyframi odczytujemy z dwóch pierwszych cyfr a (w przykładach +1), a długości
       liczb kontynuujemy jak ciąg arytmetyczny (w przykładach są równe).
    3. Czwartą liczbę budujemy cyfra po cyfrze, zaczynając od ostatniej cyfry c.
    Złożoność: O(liczba cyfr).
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
    string a, b, c;
    cin >> a >> b >> c;
    int krok = ((a[1] - a[0]) % 10 + 10) % 10;            // krok między kolejnymi cyframi
    int dl = max(1, 2 * (int)c.size() - (int)b.size());  // długość czwartej liczby
    int d = c.back() - '0';
    string wynik;
    for(int i = 0; i < dl; i++){
        d = (d + krok) % 10;
        if(i == 0 && d == 0) d = (d + krok) % 10; // liczba nie zaczyna się od zera
        wynik += char('0' + d);
    }
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
